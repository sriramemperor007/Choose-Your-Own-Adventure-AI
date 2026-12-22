
import json
import time

from sqlalchemy.orm import Session
from pydantic import ValidationError

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate

from core.config import settings
from core.prompts import STORY_PROMPT
from core.models import StoryLLMResponse, StoryNodeLLM
from models.story import Story, StoryNode

from dotenv import load_dotenv

load_dotenv()


class StoryGenerator:

    @classmethod
    def _get_llm(cls):
        return ChatGroq(
            model="openai/gpt-oss-20b",
            api_key=settings.GROQ_API_KEY,
            temperature=0.7,
            max_tokens=8192,
            reasoning_effort="low",
            reasoning_format="hidden"
        )

    @classmethod
    def generate_story(
        cls,
        db: Session,
        session_id: str,
        theme: str = "fantasy"
    ) -> Story:

        llm = cls._get_llm()

        prompt = ChatPromptTemplate.from_messages([
            ("system", STORY_PROMPT),
            ("human", "Create the story with this theme: {theme}")
        ])

        prompt_value = prompt.invoke({"theme": theme})

        max_attempts = 3
        story_structure = None

        # Generate and validate the story
        for attempt in range(1, max_attempts + 1):

            try:
                raw_response = llm.invoke(prompt_value)
                response_text = raw_response.content

                print("\n========== GROQ RESPONSE DEBUG ==========")
                print("Attempt:", attempt)
                print("Response:", repr(response_text))
                print("Response metadata:", raw_response.response_metadata)
                print("Usage metadata:", raw_response.usage_metadata)
                print("=========================================\n")

                # Check for empty response
                if not isinstance(response_text, str) or not response_text.strip():
                    raise ValueError("Groq returned an empty response.")

                # Check for null response
                if response_text.strip().lower() == "null":
                    raise ValueError("Groq returned JSON null.")

                # Parse JSON
                try:
                    parsed_json = json.loads(response_text)

                except json.JSONDecodeError as error:
                    print("JSON decoding failed!")
                    print("Error:", error)
                    print("Position:", error.pos)
                    print(
                        "Problematic text:",
                        response_text[max(0, error.pos - 50):error.pos + 50]
                    )
                    raise

                # Validate using Pydantic
                story_structure = StoryLLMResponse.model_validate(parsed_json)

                print("Story JSON and Pydantic validation successful!")

                break

            except (json.JSONDecodeError, ValidationError, ValueError) as error:

                print(f"Story generation attempt {attempt} failed: {error}")

                if attempt == max_attempts:
                    raise RuntimeError(
                        "Unable to generate a valid story after multiple attempts."
                    ) from error

                time.sleep(2 * attempt)

            except Exception as error:

                # Handle API/network errors separately
                print(
                    f"Groq/API error during attempt {attempt}: "
                    f"{type(error).__name__}: {error}"
                )

                if attempt == max_attempts:
                    raise RuntimeError(
                        "Story generation failed due to an API or network error."
                    ) from error

                time.sleep(2 * attempt)

        # Ensure a valid story exists before database operations
        if story_structure is None:
            raise RuntimeError("Story generation failed. No valid story received.")

        # Save story to database
        try:

            story_db = Story(
                title=story_structure.title,
                session_id=session_id
            )

            db.add(story_db)
            db.flush()

            # Recursively create story nodes
            cls._process_story_node(
                db,
                story_db.id,
                story_structure.rootNode,
                is_root=True
            )

            db.commit()

            print(f"Story successfully saved! Story ID: {story_db.id}")

            return story_db

        except Exception as error:

            db.rollback()

            print(f"Database error while saving story: {error}")

            raise

    @classmethod
    def _process_story_node(
        cls,
        db: Session,
        story_id: int,
        node_data: StoryNodeLLM,
        is_root: bool = False
    ) -> StoryNode:

        # Create current node
        node = StoryNode(
            story_id=story_id,
            content=node_data.content,
            is_root=is_root,
            is_ending=node_data.isEnding,
            is_winning_ending=node_data.isWinningEnding,
            options=[]
        )

        db.add(node)
        db.flush()

        # Process child nodes recursively
        if not node.is_ending and node_data.options:

            options_list = []

            for option_data in node_data.options:

                child_node = cls._process_story_node(
                    db,
                    story_id,
                    option_data.nextNode
                )

                options_list.append({
                    "text": option_data.text,
                    "node_id": child_node.id
                })

            node.options = options_list

        db.flush()

        return node
