
from typing import List, Optional
from pydantic import BaseModel, Field, model_validator


class StoryNodeLLM(BaseModel):
    content: str = Field(
        description="The main content of the story node"
    )

    isEnding: bool = Field(
        description="Whether this node is an ending node"
    )

    isWinningEnding: bool = Field(
        description="Whether this is a winning ending"
    )

    options: Optional[List["StoryOptionLLM"]] = Field(
        default=None,
        description="The available choices. Ending nodes must have no options."
    )

    @model_validator(mode="after")
    def validate_node(self):
        if self.isWinningEnding and not self.isEnding:
            raise ValueError("A winning node must also be an ending.")

        if self.isEnding and self.options:
            raise ValueError("Ending nodes cannot have options.")

        if not self.isEnding:
            if not self.options:
                raise ValueError("Non-ending nodes must have options.")

            if len(self.options) != 2:
                raise ValueError(
                    "Every non-ending node must have exactly 2 options."
                )

        return self


class StoryOptionLLM(BaseModel):
    text: str = Field(
        description="The text of the option shown to the user"
    )

    nextNode: StoryNodeLLM = Field(
        description="The next story node"
    )


class StoryLLMResponse(BaseModel):
    title: str = Field(
        description="The title of the story"
    )

    rootNode: StoryNodeLLM = Field(
        description="The root node of the story"
    )

    @model_validator(mode="after")
    def validate_story_structure(self):

        winning_endings = 0

        def inspect_node(node: StoryNodeLLM, level: int):

            nonlocal winning_endings

            if level > 3:
                raise ValueError(
                    "Story cannot have more than 3 levels."
                )

            if level == 3 and not node.isEnding:
                raise ValueError(
                    "Every node at level 3 must be an ending."
                )

            if node.isWinningEnding:
                winning_endings += 1

            if node.options:
                for option in node.options:
                    inspect_node(option.nextNode, level + 1)

        inspect_node(self.rootNode, 1)

        if winning_endings == 0:
            raise ValueError(
                "Story must contain at least one winning ending."
            )

        return self


StoryNodeLLM.model_rebuild()
